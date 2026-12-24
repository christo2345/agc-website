# Mission request: the light never stops, it circles the ring for ever (2 laps per loop); the star flashes each time it passes.
import numpy as np,os,glob,subprocess
from PIL import Image
from anim import C,K,X,Y,N,ss
name,(cx,cy),D,_,_=C[10]
B=np.asarray(Image.open('../hero10/still2x.png').convert('RGB').resize((1200,400),Image.LANCZOS)).astype(np.float32)
P=np.array([(1814,212),(1772,221),(1730,235),(1672,258),(1615,285),(1560,315),(1510,355),(1482,388),(1472,410),(1480,427),(1505,434),(1560,428),(1650,398),(1730,360),(1810,308),(1860,268),(1880,240),(1874,220),(1850,212),(1814,212)],float)*K
# smooth closed curve (periodic Catmull-Rom), then even speed
Q=P[:-1];n=len(Q);U=[]
for i in range(n):
    a,b,c,d=Q[i-1],Q[i],Q[(i+1)%n],Q[(i+2)%n]
    for u in np.linspace(0,1,24,endpoint=False): U.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
U=np.array(U+[U[0]]);S=np.r_[0,np.cumsum(np.hypot(*np.diff(U,axis=0).T))];S/=S[-1]
def pos(q): q%=1; return np.interp(q,S,U[:,0]),np.interp(q,S,U[:,1])
def at(px): i=np.argmin(np.hypot(*(U[:200]-np.array(px)*K).T)); return S[i]
h0,h1=at((1722,238)),at((1617,284))                 # behind the rocket
def vis(q): q%=1; return 1-ss((q-h0+.012)/.02)*(1-ss((q-h1-.004)/.02))
dx,dy=X-cx,Y-cy;r=np.hypot(dx,dy);fade=np.clip(1-r/196,0,1)**1.5
def ray(a,L,wd):
    c,s=np.cos(a),np.sin(a);u=np.abs(dx*c+dy*s);v=np.abs(-dx*s+dy*c)
    return np.exp(-(v/(wd*np.clip(1-u/L,.02,1)))**2)*np.clip(1-u/L,0,1)**1.3
def layer(k): return ray(0,85+120*k,3)+ray(np.pi/2,85+120*k,3)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
def flash(q): return float(ss(q/.10)*(1-ss((q-.14)/.50)))     # starts when the light arrives (q=0)
os.makedirs('f10',exist_ok=True);[os.remove(f) for f in glob.glob('f10/*')]
LAPS=2
for i in range(N):
    t=i/N;G=np.zeros((400,1200),np.float32);H=G.copy()
    for x,y,q,p,g in D:
        d=np.hypot(X-x*K,Y-y*K);q*=K;m=np.clip((q+2.5-d)/4,0,1);h=np.exp(-(np.maximum(d-q,0)/9)**2)*(d>q-2)
        z=np.cos(np.pi*(((t-p+.5)%1)-.5))**4;G+=m*(-.28+(.28+g)*z);H+=h*z*g*16
    F=B*(1+G[...,None])+H[...,None]*np.array([.62,.85,.12],np.float32)
    q=(t*LAPS+.55)%1;up=flash(q)
    if up>0:
        L=np.clip(layer(up)*up*fade*1.25,0,1)[...,None];F=255-(255-F)*(1-L*np.array([255,214,120],np.float32)/255)
    for j in range(20):
        z=q-j*.009;x,y=pos(z);d2=((X-x)**2+(Y-y)**2)/4.4
        L=np.clip(vis(z)*(1-j/20)**1.3*(.8*np.exp(-d2/10)+.12*np.exp(-d2/150)),0,1)[...,None]
        F=255-(255-F)*(1-L*np.array([255,226,150],np.float32)/255)
    Image.fromarray(np.clip(F+.5,0,255).astype('uint8')).save(f'f10/{i:03d}.png',compress_level=1)
out='../hero10/agc-hero-10-mission-request.gif'
subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i','f10/%03d.png','-lavfi','split[a][b];[a]palettegen=max_colors=255:stats_mode=full:reserve_transparent=1[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',out],check=True);print(out,os.path.getsize(out))
