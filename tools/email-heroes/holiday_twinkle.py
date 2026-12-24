import numpy as np, glob, os
from PIL import Image
for f in glob.glob('fr2/*'): os.remove(f)
b=Image.open('hero.jpg').convert('RGB').resize((1200,400),Image.LANCZOS)
B=np.asarray(b).astype(np.float32)
import cv2
_h=cv2.cvtColor(B/255,cv2.COLOR_RGB2HSV);_V=B.max(2);_Y,_X=np.mgrid[0:400,0:1200].astype(np.float32)
_ss=lambda v:(lambda u:u*u*(3-2*u))(np.clip(v,0,1))
# dark grey backdrop -> email card colour
_bk=np.array(B[2:120,2:500].reshape(-1,3).mean(0));_B=np.clip(B-_bk*1.12,0,None)*255/(255-_bk*1.12)
_obj=np.zeros((400,1200),np.uint8);cv2.fillPoly(_obj,[np.array([(1027,30),(985,115),(935,205),(870,300),(862,392),(1180,392),(1160,300),(1110,180),(1060,90)],np.int32)],255,cv2.LINE_AA);cv2.fillPoly(_obj,[np.array([(0,290),(120,345),(230,378),(330,400),(0,400)],np.int32)],255,cv2.LINE_AA)
_obj=cv2.GaussianBlur(_obj,(0,0),1.5).astype(np.float32)/255
_k=_obj[...,None]*_ss(_V/60)[...,None];B=_B*(1-_k)+B*_k
_g=_ss((_Y-330)/20)*(1-_obj)*_ss((_h[...,0]-50)/14)*_ss((_h[...,1]-.12)/.2)   # floor streak white
_w=.62*B.max(2)+.38*B.mean(2);B=B*(1-_g[...,None])+_w[...,None]*_g[...,None]
# haze behind the tree -> soft dark grey (small round lights, star and tree stay)
_D=[(1249,10,29),(1405,0,30),(1402,109,29),(1520,0,28),(1538,111,28),(1373,214,28),(1623,178,26),(1736,155,26),(1701,228,25),(1538,290,25),(1684,14,28),(2144,53,26),(2124,147,28),(2081,173,29),(2044,208,26),(2128,278,25),(2055,318,25),(2163,370,24)]
_p=np.clip(_obj*1.6,0,1)
for _x,_y,_q in _D: _p=np.maximum(_p,np.clip((_q*.5464+3-np.hypot(_X-_x*.5464,_Y-_y*.5464))/4,0,1))
_p=np.maximum(_p,np.clip(1-np.hypot(_X-1026.8,_Y-36.1)/85,0,1)**.6)
_p[(_X<860)&(_Y>175)]=1
_z=(1-_p)*_ss((_h[...,0]-38)/10)*_ss((_h[...,1]-.1)/.15)*_ss((_X-560)/60)*(1-_g);_l=(B@np.array([.299,.587,.114],np.float32))*.55
B=B*(1-_z[...,None])+_l[...,None]*_z[...,None]
_C=np.array([0x0b,0x0c,0x0e],np.float32);B=(255-(255-np.clip(B,0,255))*(255-_C)/255).astype(np.float32)
cx,cy=1879*1200/2196,66*400/732
R=215;x0,x1,y0,y1=int(cx)-R,min(1200,int(cx)+R),0,int(cy)+R
yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);dx,dy=xx-cx,yy-cy;r=np.hypot(dx,dy)
fade=np.clip(1-r/(R-4),0,1)**1.5
def ray(a,L,w):
    c,s=np.cos(a),np.sin(a);u=np.abs(dx*c+dy*s);v=np.abs(-dx*s+dy*c)
    ww=w*np.clip(1-u/L,0.02,1);return np.exp(-(v/ww)**2)*np.clip(1-u/L,0,1)**1.3
def layer(k):
    return ray(0,85+120*k,3.0)+ray(np.pi/2,85+120*k,3.0)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
col=np.array([255,236,150],np.float32)
N=48
K=1200/2196
# x,y,radius,phase,strength,cycles
D=[(1249,10,29,.10,.45,1),(1405,0,30,.55,1.0,1),(1402,109,29,.35,1.1,1),(1520,0,28,.80,.9,1),(1538,111,28,.62,.45,1),(1373,214,28,.88,1.1,1),(1623,178,26,.22,.55,1),(1736,155,26,.70,.7,1),(1701,228,25,.45,.65,1),(1538,290,25,.12,1.1,1),(1684,14,28,.30,.9,1),(2144,53,26,.50,.9,1),(2124,147,28,.18,.45,1),(2081,173,29,.68,.45,1),(2044,208,26,.92,.9,1),(2128,278,25,.40,.35,1),(2055,318,25,.75,1.0,1),(2163,370,24,.05,1.0,1)]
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
    Image.fromarray(np.clip(F+.5,0,255).astype('uint8')).save(f'fr2/{i:03d}.png',compress_level=1)
